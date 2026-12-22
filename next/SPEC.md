# Poco a Poco: the remake

The user asked for the whole game to be remade, better, in rounds, until it is the best version we can make. This file is the shared plan. Ten builders work at once, each in one area. Where this file is silent, use your own judgement and pick what a player would love.

## What is wrong with today's game (v90)
Look at it before you build: `python -m http.server` in the repo root, phone 390x844 and desktop 1280x800.
- It is two apps glued together: a website of stacked cards, and a 3D island with its own phone full of the same pages. Neither feels like the real home.
- It explains instead of showing. Every label is doubled in two languages, so buttons wrap to three lines.
- Lessons are plain quiz lists: a grey line, three buttons, half a screen of nothing. Little feels like a game.
- The islands are crowded and flat: props on every tile, string lights across the view, muddy nights, no focal point. You can't tell where to go.
- Twenty systems (farm, fields, kitchen, jobs, taxes, shops, quests, museum...) compete for attention from minute one.
- Three sides have three unrelated looks, and system fonts show through.

## The game we are making
**A small, beautiful island life that grows because you learn.** You learn for a few minutes, the island visibly gets better, and you want to come back tomorrow.

1. **One place.** The 3D island is home. The old 2D tab pages become screens inside the game. From opening the app, the next lesson is one tap away, without walking and before the 3D has loaded. If 3D fails or she prefers it, the same screens work on a drawn 2D backdrop.
2. **Learning is the best part.** Every question type is a small game with weight: big type, a clear stage, answers that move, a beat, streaks, a satisfying end. Never a form.
3. **Clear at a glance.** One main action per screen. A new player always knows the next thing to do. Systems open up one by one over the first days; existing players keep everything they already have open.
4. **One world, three moods.** One design system and one modelling kit, with a palette and landmark set for each side: English = Cozy, Geography = Fiesta, Spanish = Talavera.
5. **Calm.** Things move because something happened. Still scenery, few people, one marker.
6. **Fast.** Smooth on a mid-range phone.

## What the user has already told us (binding)
- Loves the **board format** (presidents, flags, word boards: a grid, find or type each one). Make boards gorgeous, keep how they work and every mode.
- No popups when tapping things in the world: walk there, then **one action button** does it.
- No insects, no ambient animation clutter. No sound effects other than the answer cues; keep music and the game beat.
- No emojis. Drawn art and line icons only.
- Villagers and messages use feminine Spanish for a girl player and masculine for a boy (`gx()`).
- Rewards come from learning; a finished thing does not pay again, except for the existing replay rules. The free starter pet never starves. Keep the existing rules for prices, farm hunger, taxes and jobs. Present them better, don't change them.
- Presidents "type all in order": a bare "Adams", "Johnson", "Roosevelt", "Harrison", "Bush" counts when the board's number already says which one.
- Learning content (words, sentences, answers, flags, look-alike lists, approved fixes) is carried over as is.
- The public repo holds nothing private: no personal names or emails, no keys, no real brands, no characters from existing franchises. All art, music and layouts are original; don't recreate another game's look, characters or maps.

## Who plays
- **English side:** a Mexican Spanish speaker, on a phone. Show English first; Spanish help is small, secondary, and controlled by the existing setting. Buttons carry one language, or a small second line, and never "English · Español" on one line.
- **Geography and Spanish sides:** an English speaker, on a laptop and a phone. Geography is English only.

## Safety rules
- **Progress is sacred.** Real people's progress is in localStorage `pocoapoco.v1` and in Supabase. The remake reads and writes the same `S` shape, so old and new versions and other devices stay compatible. Add fields if needed (under `S.next`); never rename, delete or repurpose one.
- While we build, the remake lives in `/next/` and uses the storage prefix `pocoapoco.next.` with a one-time copy of the real save. **Cloud writes and push are off in the preview.** The old game at the root stays untouched until the switch.
- Tests never use real accounts or the live database. Use the local fakes. Never open `.private/`.

## Tech
- ES modules in `next/src/`, vanilla JS, three.js, bundled by esbuild into `next/dist/` with code splitting and hashed chunks. `bash next/build.sh` builds everything, `bash next/build.sh js` the code. No framework. No new runtime dependency without a strong reason.
- `next/dist/` is built only by the integrator on `t3/next`. **Don't commit dist on your branch.**
- Self-host fonts (open licence, woff2 subset with Spanish accents).
- Old content files (words*.js, data.js, boards*.js, c1.js, paras.js, presidents.js, flags.js, *map.js, es/*.js, fixes.js) stay where they are and are the single source. Load them through `next/src/core/content.js`, per side, on demand. Don't fork them.
- Port proven rule modules (farm-state.js, crops-state.js, jobs.js, kitchen.js, memory.js scheduling, catalog.js, missions rules, translate checking, answer checking) rather than reinventing them. Their tests must still pass. Rewrite the presentation completely.

### Shared contracts
Core publishes working stubs for these within its first hour on `t3/next`. Until then, code against this list.
```js
// core/app.js
app.S, app.save(), app.P()            // live state, debounced save, the open side's progress (same meaning as v90)
app.side                              // "en" | "geo" | "es";  app.setSide(side)
app.me                                // "girl" | "boy"
app.on(event, fn) -> off, app.emit(event, data)
app.go(screen, params), app.back()    // screen router with history
app.screen(name, { load: () => import(...), full: bool })      // full: covers the world (lessons, boards)
app.unlocked(systemId)                // gradual opening; existing saves have everything they already used
// core/i18n.js
t(en, es?) -> { main, help }          // picks language, level and help setting;  gx("Bienvenid{o|a}")
// ui/index.js: el(), Button, Card, Sheet, Tabs, Meter, Chip, Toast, Icon(name), Dialog, List, Stage
// learn/player.js
startRound({ id, kind, title, items, onEnd }) ; registerExercise(type, { render, check })
// events: "answer" {ok, streak, kind, id}, "round:end" {kind, id, pct, isNew}, "carrots" {n, why}, "unlock" {system}, "goal" {…}
// world/index.js
world.open(place, { at }), world.close(), world.pause(), world.resume()
world.add({ id, place, at, radius, label, action, run, priority })   // one thing the player can do;  -> remove()
world.actor(id), world.say(actorId, text), world.walkTo(id), world.follow(id)
// each place: next/src/world/places/<place>.js exports { glb, spawn, bounds, colliders, spots, build(ctx) }
```
Themes are CSS variables on `body[data-side]`. No component sets its own colours or font sizes; use the tokens in `next/src/ui/tokens.css`.

## The ten areas
Stay in your folder. If you need something from another area, message its owner's contract through the integrator's notes file `next/NOTES.md` or code against the list above.

| # | Area | Folder | Owns |
|---|---|---|---|
| 1 | Core and integrator | `core/`, `next/index.html`, `build.sh`, `sw.js` | state, save copy, router, content loader, cloud sync, service worker, unlock order, **merging everyone into `t3/next`** |
| 2 | Design system and screens | `ui/`, `screens/` | tokens, components, icons, three themes, title, onboarding, Today, Learn, Me, settings, account, friends, chat |
| 3 | Lesson player and English | `learn/player*`, `learn/en/` | the round engine, all exercise types, the English lessons, end screen, music and answer cues |
| 4 | Boards and Geography | `learn/boards/`, `learn/geo/` | the board engine for all sides, presidents, flags, look-alikes, capitals, maps |
| 5 | Spanish and memory | `learn/es/`, `learn/memory/` | Spanish lessons, translate, speaking, reviews, Trouble board, level check |
| 6 | World engine | `world/engine/` | renderer, camera, movement, action button, light and day/night, loading, performance |
| 7 | World art: English, home, house | `art3d/kit/`, `art3d/en/`, `world/places/{en,home,house}.js` | the shared Blender kit and these three places |
| 8 | World art: Geography, Spanish, sea | `art3d/{geo,es,sea}/`, `world/places/{geo,es,sea}.js` | these places, the Ecocat catamaran, sailing |
| 9 | Characters and villagers | `world/actors/`, `story/` | player, pets, villagers, animation, dialogue, hearts, quests, events, seeing friends live |
| 10 | Island life | `life/` | carrots, shops, wardrobe, farm, fields, kitchen, jobs, fishing, museum, missions, trophies |

## Targets
Measured on a phone viewport 390x844, 4x CPU throttle, unless noted.
- First screen usable under 1.5 s cold on a 1.6 Mbps link, and no more than 300 KB compressed.
- First island: at most 900 KB compressed, on screen within 6 s cold and 1.5 s warm.
- Under 60 draws and 180,000 triangles in any normal view. No frame over 33 ms on desktop hardware at full resolution.
- Text at least 15 px, tap targets at least 44 px, contrast 4.5:1, nothing cut off at 360 px wide or at 1280x800. Respect reduced motion. Keyboard works everywhere on a laptop.

## Working rules
- Your worktree starts from main. Get the shared code with `git merge t3/next` (a local branch). Work on your own branch and commit small. Never commit to main or t3/next (except the integrator), and never push.
- `dev/` and `node_modules` are not in git. Use puppeteer from `C:/Users/rober/.t3/projects/poco-a-poco/dev/node_modules`, and copy what you need. Blender: `%LOCALAPPDATA%/Programs/Blender/blender-5.3.1-windows-x64/blender.exe`, headless, models built from Python code.
- Ten agents share one PC. Run one browser at a time, close it when done, and stop only processes you started (never `taskkill` by name).
- **Look at your work.** Take screenshots, open them and judge them honestly against "would I be proud to show this?" before you say it's done. Redo weak work.
- Write tests for logic and one browser test for your area in `next/test/`.
- Do the work yourself: no subagents.
- Commit as Poco (`git -c user.name="Poco" -c user.email="poco@users.noreply.github.com"`), messages ending with `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Final report, short: branch, head SHA, what works, what doesn't, tests with results, paths of 3 to 6 screenshots, and what you need from other areas.

## Rounds
1. **Build:** every area working end to end, then merged into one playable game.
2. **Judge:** fresh eyes play it and score each point of "The game we are making" from 1 to 10 against v90, with evidence.
3. **Improve:** the lowest scores first. Repeat 2 and 3 until a round finds nothing important left to improve.
4. **Switch:** when nothing v90 could do is missing, old saves are proven safe and the scores beat v90 everywhere, the remake replaces the old game.
`next/PARITY.md` (kept by the integrator) lists every v90 feature with its state in the remake. Nothing is dropped silently.
