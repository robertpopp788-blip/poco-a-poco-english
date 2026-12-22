# People: villagers, guides, companions, friends (area 9)

| Where | What |
|---|---|
| `art3d/actors/` | the cast in Blender: `bash next/art3d/actors/build.sh [names]` → `models/actors/*.glb` + `src/world/actors/cast.json`. `node next/art3d/actors/look.mjs` and `test/gallery.html` show everybody |
| `art3d/party/` | what stands around on special days → `models/party-*.glb` (`bash next/art3d/build.sh party`) |
| `src/world/actors/` | `model.js` (a person or animal, wearables), `anim.js` (all moves), `folk.js` (who is out now), `party.js` (the day on the island), `fx.js` (ball, disc, fireworks) |
| `src/story/` | `people.js` who they are, their day and taste · `lines/*.js` what they say (format: `script.js`) · `talk.js` a conversation as steps · `bar.js` draws it · `hearts.js` `quests.js` `events.js` the rules, in v90's saved shape · `geo-games.js` · `social.js` `live.js` `together.js` friends · `photo.js` `album.js` · `notes.js` mailbox and guestbook · `screens/` the pages |

**A new villager:** a row in `people.js`, a block in `lines/<side>.js`, a model name in `register.js`. `story_test.mjs` says what is missing.
**Ids never change:** they are the keys of `S.life.npc.people`.

For other areas:
```js
app.talk("en-bun")                       // the talk bar, from anywhere; app.talk(null, { game: "flag" | "globe" | "signs" | "quiz" | "who" | "tour" }) for Geography
world.actor("pet")                       // the companion. Moves: actor.play("wave" | "kick" | "hit" ...), actor.model.hold("sit" | "carry" | "fish" | "sleep" | null)
app.go("villagers", { id })  "quests"  "calendar"  "album"  "mailbox" { owner, name }
app.on("heart" | "letter" | "perk" | "quest:done" | "talk" | "photo", ...)
POCO_LIFE_NPC.discount(shop)  .shopped(keeperId)          // 0.1 from five hearts on; the first sale of the day makes friends
```
Try it: `?time=20:00`, `?date=2026-11-01`, `?friends=1` (two pretend friends, this machine only).
`first.js`: her very first walk: the guide comes over, says how to walk and names the next lesson, once in a save (`S.next.story.first`) and only in one that began today or yesterday (`newcomer()`). The words go at her first step, any tap or any talk.
`lines/geo.js` is for a grown-up who loves geography, not for a learner: every conversation is `1:`, tells something true about a place, a flag, a map or a president, and has no `*word*`. Check a fact before you add it; no office holders, no records that change, a legend is called one.
`along.js`: two on a ride: "Ride along", and friends in her second seat. Try it with `?friends=1`: Nube joins every ride; `app.world.pretend.ride("carousel", 20)` puts Kiwi on one.
`live.js` also shows the visitor what the owner changes ("decor", v90's message; checked in life/guest.js `decorFrom`, drawn by life/world.js `redecorate`), and `publish.js` keeps the copy friends visit when she isn't there. Whoever is blocked is nowhere here: `notes.js` `blocked(id)`.
`visit.js`: a friend's island: a sign with the name, a greeting, a heart, a present, the cottage, a note in the guestbook.
`folk.js` `SHORE`: places to stand on the sand, so nobody is in the way of the boat. Somebody with `home === "player"` stays with her until they are given their home back.

Tests: `story_test.mjs` (every line and rule), `people_test.mjs` (real browser; `SHOTS=1` keeps pictures, `ONLY=2` runs one part).
