# Cleanup swarm (v84): half the code, much faster

Goal from the owner: delete unnecessary code, cut the code in half, make the game very fast. Remove the sound effects (most are bad); KEEP the music.

## Baseline (main after v82)
- Hand-written code (no tests, no dev/, no word/content data files, no maps): about 2.05 MB. Target: about 1.0 MB.
- world/world3d.js: 1.23 MB minified, 401 KB gzip. Target: under 250 KB gzip for the first island, rest lazy.
- app.js 278 KB, styles.css 66 KB.

## Rules (everyone)
1. Own only the files in your brief. If you need a change in someone else's file, report it, don't make it.
   - Exception: you may delete lines in index.html, sw.js FILES and world/src/life/index.js for files you delete.
   - Keep hunger.js and world/pets.js out of scope: Astra 10 is changing them on t3/starter-safe.
2. Remove:
   - dead code: unused functions, old paths that nothing reaches, duplicate helpers, debug code, commented-out blocks, unused CSS selectors
   - over-long code (rewrite it shorter)
   - all sound effects, footsteps and ambient. Music stays.
   Do NOT remove a feature the player can see or use (other than sound effects) without asking the manager first.
3. Do not touch content data (words*.js, data.js, paras.js, presidents.js, flags.js, c1.js, boards*.js, es/ content files, maps). Only code.
4. Speed:
   - Nothing should run per frame unless something is moving on screen. Prefer events to polling.
   - Load per side and per island: don't load what this screen doesn't use.
   - Fewer draws, merged meshes, no per-frame allocation.
5. Tests:
   - dev/test.sh (known failures 4, 7, 8, 24; run old smokes with `node -r ./hook.js`), shot-island, es/smoke, shot-ui, your areas' tests.
   - Delete tests only for code you deleted, e.g. sound effect checks.
6. Measure before and after:
   - bytes of your files
   - for 3D work: world/src/perf.mjs, draws, frame time, first-island download
   Put the numbers in your report.
7. Git:
   - Branch t3/cut-<area> from main.
   - Commit as Poco with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
   - No version bump, no push.
   - Don't commit world/world3d.js. Rebuild it only to test.
8. Report:
   - the commit
   - bytes before and after
   - what was removed
   - test results
   - anything you wanted to remove but didn't (ask)

## Areas
- **cut-sound** (Opus B1):
  - Owns life/sound.js, life/sound.css and world/src/life/sound.js.
  - Delete all effects, notes, footsteps and ambient. Keep the music radio and one music volume.
  - Keep `play()` and `note()` as tiny no-ops so callers don't break. The others delete their calls.
- **cut-app** (Opus B2):
  - Owns app.js, styles.css, ui.css and ui-games.css.
- **cut-2d** (Opus E):
  - Owns shop.js, memory.js, missions.js, farm-state.js, crops-state.js, kitchen.js, jobs.js, chat.js, friends.js, realtime.js, cloud.js, translate.js, ui.js, world/chat.css and es/content.js (code only).
- **cut-life2d** (Opus N1):
  - Owns life/*.js and life/*.css, except sound.
- **cut-load** (Opus R1):
  - Owns index.html and sw.js.
  - Load scripts with defer, and lazy-load per side: es files only on es, geo data only on geo, life modules only when the island or the page opens.
  - Owns startup time: measure time to first screen in Chrome with a 4x CPU slowdown.
- **cut-world** (Astra 6):
  - Owns world/src/*.js except the life folder, plus world/src/build.sh.
  - Make code splitting work: life areas as a lazy chunk, three.js imports trimmed. Reduce per-frame work.
- **cut-life3d** (Astra 9):
  - Owns world/src/life/*.js except sound.js.
  - Shrink the code, delete calls to sound effects, merge static props, stop per-frame work when it's off screen.
- **cut-assets** (Astra 7):
  - Owns the GLBs and the Blender build scripts (world/src/build_*.py, world/src/life/build_*.py).
  - Smaller GLBs: fewer verts, shared materials, merged static meshes, texture sizes. Keep the node names the code uses (grep for them).
