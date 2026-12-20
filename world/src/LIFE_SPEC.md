# Life swarm (v81+): everything has an interaction

User: "the game is too empty... add animations, interactions, npcs, different shops etc, everything in the game should have an interaction whether big or small". 20 agents work at once, so these rules keep merges sane.

## Rules for every agent
1. Base: main at v80 or later (`git pull`). Own branch `t3/life-<area>`, own worktree. Never push, never bump the version. Commit as Poco, message ends "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>".
2. Put your code in your OWN files. 3D code: `world/src/life/<area>.js` exporting `install(ctx)` (returns `{ tick(dt, now), dispose() }` or nothing). Register with ONE line in `world/src/life/index.js` (a list; just add your line). 2D code: `life/<area>.js` (a plain script setting `window.POCO_LIFE_<AREA>`), added with one line to index.html and sw.js FILES. CSS: `life/<area>.css`.
3. Models: your own GLB `world/life/<area>.glb` from your own Blender script `world/src/life/build_<area>.py` (headless Blender 5.3.1, like build_items.py). Do NOT edit build_island.py, island GLBs, layout*.json or world.js except the tiny hooks the engine lead (Astra 6) provides. Load your GLB lazily.
4. `ctx` (made by Astra 6 on `t3/life-api`, read it there; until it lands, build content and logic first): scene, camera, the island id (en/geo/es/home/house/...), walkable ground + colliders + path helpers, `ctx.spots(kind)` (free places to put things), player position, `ctx.tap(object3d, handler)` (tap target with label), `ctx.say(object3d, text)` (speech bubble), `ctx.card(html)` (bottom sheet), `ctx.timeOfDay()` + `poco:time-of-day` event, `ctx.api` (the app api: save, toast, eco, lang "bi"/"en", side), `ctx.sound(name)`, `ctx.onTick`.
5. Interaction rules: tap/click anything -> a reaction (animation, sound, bubble, small card). No dead objects. Text bilingual (English · Mexican Spanish) on the English side (`lang === "bi"`), English only on geo/es. No emojis. Original art only; no real brands, logos or copyrighted characters.
6. Economy: carrots come ONLY from learning (lessons, boards, quick checks, learning quests). Shops and everything else only SPEND carrots or give items/friendship. Nothing dies from the new systems.
7. Performance: stay within the budget in world/src/PERFORMANCE.md: instancing, merged meshes, pause far things, few real lights. Measure with world/src/perf.mjs.
8. Tests: your own `world/src/life/test_<area>.mjs` (Chrome, uses the existing test helpers) and/or `life/<area>_test.js` (node); plus shot-island and `bash dev/test.sh` (known failures 4, 7, 8, 24). Write screenshots to `.private/life/<area>/`.
9. State: `S.life.<area>` (create lazily; old saves must load). Sync is automatic (whole S).
10. Report: branch, commit, what you added, screenshots, what wasn't tested.

## Areas (owner)
- api + English village folk: Astra 6 (also owns world.js hooks)
- Spanish village folk: Astra 5
- Geography village folk: Astra 7
- home island decorations all usable: Astra 8
- nature: trees, rocks, grass, birds, water, weather: Astra 9
- house interior, every furniture usable: Astra 10
- Spanish village shops 3D (walk-in): Astra S1
- English village shops 3D (walk-in): Astra S2
- bugs, beachcombing, digging, museum 3D: Astra S3
- rides and vehicles: Astra S4
- shops engine + stock: Opus B2
- NPC dialogue + friendship: Opus N1
- learning quests from villagers: Opus R1
- 2D pages for everything new: Opus E
- social with friends (emotes, sit together, photo mode): Opus V
- collections + museum logic: Opus G
- sound: Opus B1
- events and calendar: Opus M1
- Geography learning NPCs: Opus F
- name-everything vocab mode (EN/ES): Opus H
