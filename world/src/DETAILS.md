# Island detail and mobile performance

The reference is local main at fe6e6b9, including missions, the farm, companion care, live friends and updated carrot rewards. Each pair below shows **before / after** on the same machine. The script uses Chrome/159.0.8154.107, 390 × 844 CSS pixels, touch emulation at DPR 3, and 4× CPU throttling. Each scene settles for 20 frames before 24 measured intervals. Shadow passes count towards the draw and triangle totals.

## Rendering

| Scene | Median ms | p95 ms | Median draws | Median triangles | Textures | Native GPU median ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| English | 99 / 89.5 | 122.7 / 109.1 | 47 / 33 | 181,554 / 99,191 | 2 / 2 | 8.2 / 8.4 |
| Walking | 112.1 / 98.1 | 131.4 / 111.9 | 95 / 67 | 316,412 / 190,440 | 2 / 2 | 8.5 / 8.4 |
| Geography | 89.3 / 84.2 | 116.1 / 119.3 | 44 / 30 | 156,868 / 80,853 | 2 / 2 | 8.6 / 8.2 |
| Spanish | 121.1 / 77.3 | 164.8 / 102.6 | 53 / 39 | 213,156 / 122,051 | 2 / 2 | 9.3 / 8.4 |
| Home | 69.9 / 43.3 | 90.8 / 59.2 | 36 / 23 | 120,964 / 66,410 | 2 / 2 | 8.5 / 8.5 |
| House | 62.5 / 54.9 | 85 / 95.6 | 83 / 32 | 75,778 / 60,904 | 2 / 2 | 9.8 / 8.4 |

SwiftShader results are relative. The native GPU check used Chrome’s default flags, an RTX 5060, the same 4× CPU throttling and an unthrottled local network. Frame times vary with other work on the machine. The harness records actual render intervals, so an occasional shadow refresh or hitch can dominate a small p95 sample. Walking uses the English island. Both builds settled at DPR 1.25 with SwiftShader and DPR 2 on hardware. All six software medians improved. House p95 rose 12.5% in this short sample, while its native p95 fell from 15.5 to 9.7 ms.

## Loading

| Measurement | Before | After |
| --- | ---: | ---: |
| Interactive home (ms) | 3,677 | 4,322 |
| Home with service worker (ms) | 490 | 739 |
| First English island (ms) | 6,648 | 6,770 |
| English island after reload (ms) | 983 | 665 |
| Same-page English revisit (ms) | 630 | 861 |
| First Geography island (ms) | 3,760 | 3,439 |
| First Spanish island (ms) | 4,745 | 3,776 |
| First personal island (ms) | 10,120 | 8,307 |
| Transferred through service worker installation, bytes | 3,789,595 | 2,772,393 |
| Full sequence, bytes | 8,692,553 | 6,865,573 |
| All eight models, bytes | 4,664,928 | 3,652,372 |
| Companions, bytes | 749,284 | 426,708 |

To check startup variability, two additional pairs ran through warm home with fresh profiles in reverse and forward order. Across all three pairs the cold median was 3,677 / 3,972 ms and the warm median was 490 / 711 ms. The warm slowdown and slower same-page revisit in the full run remain open. The byte totals through installation were identical on repeat runs.

The full runs use CDP on both the page and service worker with 150 ms latency, 1.6 Mbps down and 750 kbps up. Counts cover response bodies, including worker requests. Each run serves its own inventory artwork. Both include the service worker’s companion download and all eight model files. The test server blocks external HTTPS.

The earlier performance pass recorded 6,558,713 bytes before the farm, live friends and companion collection. The current route is 4.7% above that earlier run and 21.0% smaller than the same-feature reference. The eight models together are 1.3% larger than the original seven.

## What changed

- English has a flower mosaic, tiled roofs, painted doors and blossom trees. Geography has a compass rose, a ribbed dome, a clock, palms and flowering cacti. Spanish has glazed tile details on the kiosco, bell tower and shops.
- The dock, boat, cottage, house, farm, player outfits and all companion rigs have new detail. Only fixed colours are baked. Emissive materials, clothing dyes, chicken variants, walls and floors remain independently adjustable.
- A single vertex-coloured water mesh changes from lagoon to offshore colours. A second draw animates ripples, glints, gulls, butterflies, grass and chimney smoke. Reduced motion freezes the new movement. Entering the house hides both meshes.
- Static details join their parent in Blender. Low-poly foliage and small bevels offset the added geometry. This avoids separate objects for individual tiles, flowers and stitch marks.
- The 117 inventory PNGs now use per-image 256-colour palettes at the original 128 × 128 with transparency. They total 699,008 bytes, down from 2,354,884. Full RGBA was over the transfer budget. Small gradient differences are possible.
- A fade keeps the fixed canvas at viewport size during entry. Translating its parent briefly changed the first camera projection on fast reloads.

## Reproduction

From the repository root, run `npm install --prefix world/src` to install the renderer, bundler, PNG encoder and browser harness. Build with `bash world/src/build.sh`. Run `node world/src/perf.mjs after` and `QUICK=1 node world/src/perf.mjs native-after native`. For comparison, run the same commands with distinct labels and `PERF_ROOT` pointing at the reference checkout with its own art/items directory. JSON samples and screenshots are under `.private/perf/<label>/`.

## Verification

The island, Spanish island and economy screenshot scripts passed in Chrome. Local copies used a free port and waited for in-game arrival and movement. World, home, house, farm, pet and multiplayer browser checks passed. Multiplayer used two local clients and the test backend. The memory, mission, farm, companion and carrot unit checks and both language and memory smoke suites passed. All 117 icons decoded with transparency. A model comparison checked node names and transforms against main. Door, layout and collider data were unchanged.
