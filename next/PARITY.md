# Parity: everything v90 can do

Read from the code of version 90 (not from memory or the old specs). Nothing leaves this list silently: if something is dropped or changed on purpose, it says so here and why.

**How to use it.** Each line has a number to refer to. *From* is where v90 does it. *Area* is who rebuilds it (SPEC, "The ten areas"). *State* is what the shared branch `t3/next` can do today:

- **done** works in the remake and a test or a screenshot shows it
- **part** some of it works; the note says what is missing
- **open** not on `t3/next` yet (it may already be on its area's branch; the integrator updates this at each merge)
- **changed** done differently on purpose, with the reason

"Rules" means the numbers and the logic. Prices, wages, taxes, hunger, growth and payments run on copies of v90's rule files, changed only where modules and the calendar needed it (`src/core/packs/rules.js`, `src/life/rules/`). They are not v90's own files, so sameness is checked, not given: rules_test, numbers_test and the players' own tests give v90 and the remake the same save and the same days and compare the results. A line whose rules are done can still be open: a player can't use rules without a screen.

Last updated: second round, all ten areas merged, after Judge C's check of saves, speed, parity and the switch.

## A. Saving, accounts, the app itself

| # | Feature | From | Area | State |
|---|---|---|---|---|
| A1 | One save (`pocoapoco.v1`) for all three sides; every older save is brought up to date (three fixed reminder times, one-lawn island, Europe's 5 groups to 2, old flag scores, eggs and coop, missing fields) | app.js loadState, fixProg, ECO; geo.js FS, capSel | 1 | done (save_test goes v90 → remake → v90 on all sides) |
| A2 | Preview works on a copy of the real save and never touches the original | new | 1 | done |
| A3 | Copy a backup as text; load one | settings copy, load | 1 + 2 | done: Me, Backup and more (screens_test) |
| A4 | Erase everything, all sides, after a question | settings reset | 1 + 2 | changed: two choices instead of one, with words that say what they do. "Erase this device" forgets everything here, signs out and leaves the account alone; "Start your account over" puts the account back to zero on every device, needs a connection and keeps a copy here (devices_test) |
| A5 | Create an account; sign in; "already have one" turns into signing in; friendly words for each error; show password; last email remembered | accountForm, authMsg | 1 + 2 | done (accounts_test, on a fake server). In the preview, on purpose, only reading |
| A6 | Forgot password by email; the link opens "choose a new password" | newPasswordView | 1 + 2 | done (accounts_test) |
| A7 | Sign out clears the device, after a question; unsent progress is not lost | accountView | 1 + 2 | done: it refuses while something is unsent, unless forced. Nothing of the last person is left to see: what the account doesn't have waits hidden on the device, and only that account is shown it (devices_test) |
| A8 | Sync: newest save wins, on open, on return to the app and after changes; a signed-out player's progress joins the account | cloudInit, cloud.js | 1 | changed: two devices, or a v90 page left open, no longer write over each other. A save only goes in if the account still holds the copy this device last saw, checked in the same request; otherwise what was learned is brought together, nothing is paid twice, and if both did something on the island the person picks and the other copy is kept. No phone clocks. A guest's bigger progress and the account's never replace each other without asking (merge_test, devices_test, cloud_test) |
| A9 | "Progress is saved to your account" or an invitation to sign in, under Learn | cloudLine | 2 | done: the account line in Me |
| A10 | Overseer: the owner sees every account (streak, last 14 days, words known, scores, island) | overseer, setup_admin.sql | 2 | done: Every account, in Me, for the owner only |
| A11 | Works offline; a new version arrives by itself | sw.js | 1 | done (offline_test, visits_test): from the second visit too, also on a host that doesn't zip. Its own caches |
| A12 | Installs as an app on phone and laptop, with icons | manifest.json | 1 | done (own manifest for `/next/`) |
| A13 | (new) Your other progress: every copy that something took the place of (a backup loaded, an island not picked, an unreadable save, the last save of v90) is kept, shown only to the account it belongs to, and can be used again or saved as a file | new | 1 + 2 | done: Me, Backup and more (devices_test) |
| A14 | (new) No room left on the phone: it says so, goes on from memory and still saves to the account; two open tabs are brought together | new | 1 | done (devices_test) |
| A13 | Only the open side's content loads; the others when she switches | index.html loader | 1 | done |
| A14 | Back works everywhere: arrow, Escape, browser button, swipe; one step at a time; full-screen games ask before losing a round | ui.js | 1 | done in the router (router_test); each game must register its question with `ctx.onBack` |
| A15 | Page transitions, off with reduced motion | ui.js swap | 1 | done |
| A16 | Short message at the bottom ("toast") | app.js toast | 1 + 2 | done |
| A17 | If the 3D can't start, the game stays usable without it | W3FAIL | 1 + 2 + 6 | done: the drawn island with the same things to do as buttons (world_test) |
| A18 | A new day while the app is open: missions, checks and rules move on | today(), sync | 1 | done: "day" event |
| A19 | Everything opened gradually | **new, not in v90** | 1 | done: 19 systems, an old save keeps all it has used (`src/core/systems.js`) |

## B. First visit, sides, Today and Learn

| # | Feature | From | Area | State |
|---|---|---|---|---|
| B1 | Pick a side first: English, Geography or Spanish; sign in from there | pickSide | 2 | done |
| B2 | Name; choose the level yourself (A1, A2, B1; Spanish also B2) | onboarding | 2 | done |
| B3 | Level check: 5 questions a level (2 words, 3 grammar), 4 right to go on, "I don't know", the result with each level's score, start there or elsewhere | placement | 5 | done: the same questions and pass mark, stops as soon as a level is decided; each level's score is shown (4 of 4 right; a level without one right answer is left out) and the words known |
| B4 | Retake the level check or jump to a level later; old progress stays | settings level, retest | 5 + 2 | done: from Me |
| B5 | Switch side from anywhere; each side keeps its own progress; the phone opens to the last one | setSide, switchLine | 2 | done: Me, or by boat |
| B6 | Today: greeting by time of day, name, streak, how many lessons are left | home | 2 | done |
| B7 | **Continue**, the one big button: checks due, then the next lesson, then a new word board (or an unfinished Geography game), then more practice or beating a best score | nextStep, checksStep, geoHome | 1 + 2 | done: Today's one button |
| B8 | Today's three lessons (or four Geography games) as steps that get a tick | home, geoHome | 2 | done: the path of three stones. Geography offers the game with the least finished instead of four steps |
| B9 | Carrots and "N up for grabs" (first finishes still open plus today's practice) | wallet, upForGrabs | 2 + 10 | done: the purse on Today, "to earn" on Learn |
| B10 | Alerts on Today: hungry companion, animals, thirsty or ripe fields, taxes due or late, egg about to be found | wallet, petWarning, farmWarning, cropsWarning, taxWarning | 2 + 10 | done: one calm line right under Start names all that needs care (companions and animals that went without food, plants on their last day, taxes, late ones as late) and leads there; the harvest and the rest follow lower down. The first companion only asks, it never warns. An egg about to be found has no line: finds show on the island |
| B11 | The week's missions as a card on Today | missions.js card | 10 + 2 | done: Today has one small line with the day's next open goal and a dot for each; the week's goals are on the goals page; a finished goal gets its own line on Today |
| B12 | Learn: every game in sections that fold, each with a ring, status and count due; it remembers what is open and where you were | home learn, ui.js section | 2 | changed: no folding sections; lessons first, then the boards of a level or game on shelves, with a search |
| B13 | "Do all three now"; another round of any lesson when done | startBlock chain, extra | 3 | done: the end of a lesson leads to the next one; any lesson again |
| B14 | Reward shown on each game before playing: +40, +1 today, or today's done | rwTag | 3 + 4 | done: on every card of Learn and on Today |
| B15 | A hint to set reminders until they are set | noRemindersHint | 2 | done: a line under Today from the second day |
| B16 | Welcome tip on the first day | home first | 2 | done |

## C. Lessons (English and Spanish sides)

| # | Feature | From | Area | State |
|---|---|---|---|---|
| C1 | Three lessons a day: Grammar, Translate, Speaking, about 2 minutes each | SKILLS, startBlock | 3 + 5 | done (learn_test, es-memory-ui_test) |
| C2 | Spaced repetition: 8 steps, a miss drops two and comes back in the same round | record, resolve | 1 + 3 | done in core (rules_test) |
| C3 | The amount of new material grows with two rounds of 85% and shrinks when it's hard; "Level up" at the end | overload | 1 + 3 | done (learn_rules_test, against v90) |
| C4 | New, due, weakest: how a round is filled; extra round and review round | buildQueue | 1 + 3 | done (learn_rules_test) |
| C5 | Grammar, choose from four (1 to 4 keys) with the rule as a tip, Spanish help under it | exGrammar | 3 | done |
| C6 | Grammar, type the missing words; small typos and accents forgiven with a note | exGrammar, checkTyped, checkEs | 3 + 5 | done |
| C7 | Grammar, build the sentence from tiles with one trap word; hear it fast or slow; show the blank | grammarTiles | 3 | done |
| C8 | Grammar, say the whole sentence; "can't talk now" turns it into tiles | grammarSay | 3 | done |
| C9 | The question type follows how well you know the item (choose, build, type, say) | grammarMode | 3 | done (learn_rules_test) |
| C10 | Translate: a paragraph into your own language, words that help, listen, key words marked found or missed next to the model text, then **you** decide "I got it" or "Not quite" | exTranslate, translate.js | 3 (en), 5 (es) | done: sentence by sentence, and she marks it herself. New on the Spanish side: a paragraph she knows (box 2) comes the other way, into Spanish |
| C11 | Speaking: listen and repeat, then read it first, then from memory; the words you said light up; percent; pronunciation tips | exSpeaking | 3 + 5 | done for Spanish: "5 of 6 words came through" instead of a percent, the word that came out differently is named, and the meaning is in sight before she speaks (es-memory_test, es-memory-ui_test) |
| C12 | Free talk on a topic with a goal in words, shown as you speak | exTalk | 3 + 5 | done |
| C13 | No microphone or no speech support: rate yourself | selfBtns | 3 | done: a self check that never answers for her |
| C14 | The microphone stops when the app is hidden and never fights with the voice | startRec, visibilitychange | 1 | done in `core/speech.js` |
| C15 | Hear anything, normal or slow | sayBtn | 1 + 3 | done |
| C16 | End of a lesson: score, longest run, carrots, what to remember, the level line, next lesson, "that's enough for now", today's goal party | finishBlock, endCard | 3 | done |
| C17 | Confetti at 90% or a new best; buzz on answers | endFx, kick | 3 | done: petals instead of confetti; buzz as before |
| C18 | A counter of right answers in a row | runner | 3 | done: the streak, and the sun behind it |
| C19 | Enter checks and goes on; the phone keeps its keyboard up | keydown | 3 | done |
| C20 | "My answer should count": reviewed answers come back once on Today and count from then on | reviewNote, fixes.js | 2 + 3 | done: each try goes to the review through v90's queue (cloud_test), not in the preview; the answers show under Today and in Me |
| C21 | All English content: 1,155 words, 105 grammar items, 52 speaking items, 14 paragraphs | data.js, words*.js, paras.js | 3 | done: the same files |
| C22 | All Spanish content (21 paragraphs), Mexican Spanish with tips in English | es/*.js | 5 | done: the same files |
| C23 | "Bienvenid{o\|a}" follows the character | util.js gx | 1 | done |

## D. Boards for words (both language sides)

| # | Feature | From | Area | State |
|---|---|---|---|---|
| D1 | Levels A1 to C2, up to 10 boards each, 24 words a board; the board you were on is remembered; it starts at your lesson level | boardSet, esBoards, wbLevel | 4 + 5 | done |
| D2 | Tap the right word on the board; the word turns into its picture; 3 tries, then it glows; Skip sends it to the back | wbPlay | 4 | done (boards_test); found tiles keep picture, word and meaning, and the finished board stays until you go on |
| D3 | One word at a time: type it, starting letters as a hint after each miss, "Show me", it comes back a few later | wbOne, typeRound | 4 | done |
| D4 | See all 24 first; tap one to hear it in a sentence | wbLook, wbPopup | 4 | done |
| D5 | Easy (words stay, with a sentence) and Hard (they vanish, no sentence), remembered a level | WL hard | 4 | changed: remembered for each kind of game (words of each language, presidents, capitals, flags) in `S.next.learn.levels`, learn/boards/level.js. Everything starts on Easy, also after a hard board in v90, which made every new board hard and took the sentence with a gap away from beginners |
| D6 | Recorded voice for the drawn boards, the phone's voice for the rest | sayWord, voice/ | 1 + 4 | done |
| D7 | Spanish: part of speech and article shown, article optional when typing, note when it's wrong | wbPosLabel, wbArtNote | 5 | done |
| D8 | Best score a board and mode, time, new best | result, WS bests | 1 + 4 | done: the same score as v90, right the first time out of all; it is on screen at once, with "10 of 12 on the first try" |
| D9 | End: practice only the missed ones, again, next board (across levels) | wbEnd, wbAfter | 4 | done |
| D10 | Laptop: arrow keys move, typing the first letters jumps to a word | ui-games.js | 4 | done, also typing a tile's number |
| D11 | The header stays on top while the board scrolls | pinHead | 4 | done: the board fits the screen, the question stays |
| D13 | New: the first board of a kind shows three cards before it asks (picture, name, one thing to remember); "Just ask me" skips them for good | learn/boards/meet.js | 4 | done (boards_test) |
| D14 | New: a typed word that is another word of the board: what it means ("cat" is gato) | learn/boards/words.js | 4 | done |
| D12 | Leaving in the middle asks first | wbPlay quit | 4 | done |

## E. Geography

| # | Feature | From | Area | State |
|---|---|---|---|---|
| E1 | Presidents board: all of them or four ranges; "Where is…", 3 tries, a hint, then it shows; portraits; Easy keeps them, Hard blanks them | presBoard | 4 | done (boards_test); a range or all of them shows every way to play it on one sheet, with best scores and pay; left halfway, it goes on later |
| E2 | Type or say them all in order; bare "Adams", "Johnson", "Roosevelt", "Harrison", "Bush" count when the number says which; else "which one?" | presTypeAll, presTyped | 4 | done |
| E3 | Same in random order | ptrand | 4 | done |
| E4 | Hands-free: say one name after another; close-sounding words understood; another president named aloud counts as a miss, never by accident; "show me" and "I don't know" by voice | presListen, presHeard, PRES_EAR | 4 | done in code; not yet tried with a real microphone |
| E5 | Presidents typing practice, spaced: name, number, years in office; new ones 3 at a time; a tap on the portrait shows the facts | presStart, presPopup | 4 + 5 | done: Bit by bit, in the atlas. The new ones are met first, with portrait, number and clue |
| E6 | Flags: 8 regions in any mix; one flag pops up (type or say), tap the right flag, type or say each flag; Easy and Hard | flagStart, flagBoard | 4 | done |
| E7 | "Congo", "Guinea", "Korea": asks which one, not a miss; Chad and Romania are never a miss for each other | flagTyped, flagTwin | 4 | done (geo_rules_test) |
| E8 | Look-alike flags: set 1, set 2 or both, same modes, and a page to see families side by side | lookSets, lookSee | 4 | done, and more: what really tells every flag apart, on that page, after a mix-up and under the finished board (learn/geo/tells.js). Syria is out: its flag of 2025 looks like nobody else's |
| E9 | Capitals: US states, Europe, Africa; groups A to Z in any mix; type or say; hints; spelling forgiven; Easy and Hard | capPlay, capSel | 4 | done, and more: hands-free by voice like the presidents, and what a wrong city really is (Lagos was the capital until 1991; Malabo costs no try). Hard has no hints, also after a miss |
| E10 | See them all, pick the hard ones | capSee | 4 | done: the atlas |
| E11 | Capitals on a map: zoom with buttons, wheel and pinch, drag, tap the nearest dot, blinking dot after 3 tries | capMap, *map.js | 4 | done; changed: 47 of the 54 dots of Africa stood in the middle of the country, now they stand on the capital (learn/geo/afdots.js) |
| E12 | Practice only the missed ones after any game | flagEnd, capPicker | 4 | done |
| E13 | Trouble board, one for each capitals set: send missed ones there, play it by typing or on the map, 3 in a row and you may take it off, dots show how close | trPicker, trPage, trEnd | 5 + 4 | done: learn/memory/troubles.js, with the map and typing of area 4; what was just missed is offered first, one tap to add |
| E14 | Best scores a game, group, mode and difficulty | bests | 4 | done; every one on one page, easy and hard side by side: `geo { game: "best" }` |
| E15 | Everything in English only | geo | all | done at this merge; a rule for the next ones |

## F. Memory: checks, medals, trophies, progress

| # | Feature | From | Area | State |
|---|---|---|---|---|
| F1 | Every answer updates how well you remember that item (time, hints, easy or hard question) | memory.js seen | 1 | done: the same file |
| F2 | 90% on the first try and a set is "learned" and joins the checks | learnRun | 1 + 5 | done |
| F3 | Quick checks: a few questions from each due set, weakest first, within 3, 5, 10 or 15 minutes a day; the rest waits for tomorrow | plan, startChecks | 5 | done: learn/memory, in helpings of 12 at most |
| F4 | End of the checks: what held, what wobbles, when it returns | summary | 5 | done |
| F5 | Learned, Solid (a week), Locked in (a month), Permanent (three months); a wobbly medal and its comeback | finishCheck, passed | 5 | done: the rule is the same file, shown on What you know |
| F6 | Medal chips on each game with the next check | chips | 5 + 4 | done (progress_test): the medal and its next check on every card of Learn, a sentence in its sheet; also in the atlas and on What you know |
| F7 | "Hold off on new sets" when behind; "Learn something new" when light | todayCard | 5 | done |
| F8 | Days kept in a row, with free days for rest | keepStreak | 5 | done |
| F9 | Trophies: milestones, habit, beating yourself; each pays carrots once; progress on the rest | achDefs, award | 10 + 5 | done: earned and paid as in v90, shown on the trophies page with progress |
| F10 | Trophy room: medals by level, shelf of every set, daily time | trophy | 10 | done (progress_test): medals by level, a shelf with every set, daily time and pace, on top of the trophies page |
| F11 | Progress page: streak, best streak, days, last 14 days, learned and strong by skill, best scores, presidents to practice, island life | stats, geoStats | 5 + 2 | done (progress_test): `progress`, from Me and What you know, with a line of what was learned day by day as well |

## G. Carrots and missions

| # | Feature | From | Area | State |
|---|---|---|---|---|
| G1 | First finish 30 to 40; new material 20 to 32 plus 3 an item; anything repeated 1 a day; no cap | payCarrots | 1 | done (rules_test compares) |
| G2 | The reward line at the end of every game | payCarrots | 3 + 4 | done: on every end screen |
| G3 | Three or four daily missions and three weekly ones, chosen by what you need and own | missions.js pickDaily, pickWeekly | 10 | done (life_logic_test) |
| G4 | 22 kinds: checks, lessons, 90%, new best, learn a set, fish, place, use, visit, friend, harvest, taxes, outing, cook, keep or play 5 days, a better medal… | DEFS | 10 | done; the learning kinds count once areas 3 to 5 call `app.life.note` |
| G5 | Collect the reward yourself; a mark when one is ready; "go" takes you there | doClaim, go | 10 | done |
| G6 | An extra learning mission on event days | events.js missionFor | 10 + 9 | done: the day's event gives its goal (story/day.js to life/goals.js) |

## H. The islands

| # | Feature | From | Area | State |
|---|---|---|---|---|
| H1 | Three villages and your own island, in 3D, each in its style; a cottage you can enter; bunkhouse; tavern at night | world.js, layouts | 6, 7, 8 | done: three islands, yours in four sizes, the cottage, and the bunkhouse and the tavern from the inside |
| H2 | Walk by tapping, dragging or keys; the camera follows; pinch, wheel and buttons to zoom; you show through walls | world.js input | 6 | done (world_test) |
| H3 | One action button for the nearest thing; tapping something walks there; Enter or E on a laptop; no popups | actions.js | 6 | done (world_test) |
| H4 | Buildings are lessons and games, with their name and what's due over them | places, islandInfo | 6 + 7 + 8 | done, quieter: names on the button, and a small flag beside every door that has something today (a lesson not done, a new board, Geography's next game). No numbers over the roofs |
| H5 | Your companion follows, talks (its own lines), tells you when it's hungry | companions.js | 9 | done: walks along, has its own lines and says when it is hungry (people_test) |
| H6 | Sail by Ecocat to any island, with the trip and the arrival at the dock | world.js, routes | 8 | done (islands_test) |
| H7 | Where you stood is kept when you leave a building | LAST | 6 | done: closing a screen, a round or a house, and coming back to an island, puts her where she stood. By boat she lands at the dock (islands_test) |
| H8 | Day, golden hour, dusk, night and dawn by the local clock; lamps and windows light up; stars | timeOfDay.js, nightSky.js | 6 | done |
| H9 | Rain now and then with puddles and a rainbow; can be turned off | nature.js, settings weather | 6 | done: v90's rule to the minute (world_test compares them), puddles, a rainbow by day, and the switch |
| H10 | Shake a tree for an apple or coconut, crab and shell on the beach, flowers, puddles | nature.js | 6 + 9 | **changed**, agreed: the crab goes, it is clutter. Flowers are there, puddles come with the rain; the tree that gives fruit and the shells come with area 10 |
| H11 | Detail adjusts itself to the phone | quality.js | 6 | done |
| H12 | A friend's island, drawn from what they published, with their character and companion | visit | 6 + 9 | done against a fake server: their island with their things, their character and companion when they are there |

## I. Your island, house and things

| # | Feature | From | Area | State |
|---|---|---|---|---|
| I1 | Shop with 9 sections; price, "N more to go", owned, limits, what must come first; closed while taxes are late | shop.js page, unavailable | 10 | done (life_screens_test) |
| I2 | Village shops' extra goods: snacks, tools, finishes, pet things, flowers, clothes in new colours, spices, souvenirs, maps | life/shops.js | 10 | done (life_world_test) |
| I3 | Decorate: place, move, turn and put away, only where there is room; old layouts are packed so nothing overlaps | furnish.js, islandUI.js | 10 + 6 | done: the whole garden or room from above, a row of everything she owns, one piece after another; green or red for where it fits; drag, tap, turn, put away (also with the keys). Without 3D a piece finds its own place. Old layouts are not packed: everything stands exactly where v90 had it, so two things that overlapped there still do. No spot v90 allowed lies over water here |
| I4 | Decorate the house: 26 pieces, on the floor or a wall, wall and floor finishes, starter furniture | catalog home | 10 + 7 | done; pictures keep clear of the window and the door |
| I5 | Bigger island in 4 sizes | land2 to land4 | 10 + 7 | done |
| I6 | My things: what you own and have placed; place it, wear it, share a snack | bag | 10 | done |
| I7 | Wardrobe: head, face, back, dress colours; the companion's hat, glasses, bag, scarf; seen in 3D by you and friends | wardrobe.js | 10 + 9 | done: worn in 3D by her, the companion and visiting friends |
| I8 | Girl or boy, changed any time | me | 2 + 9 | done: Me, and the character on the island changes with it |
| I9 | Everything placed can be used: swing, slide, trampoline, hammock, hot tub, campfire, piano, kite, telescope (7 stars and a moon), fountain wish, mailbox letters, easel, windmill and more | home-decor.js | 7 + 10 | changed: each has its little action and v90's line; letters, wishes, stories, and the telescope open. The piano makes no music: no sounds except answer cues |
| I10 | At home: lamps, curtains, TV, radio and jukebox, piano and guitar, books to read, drawing desk, nap, washstand and bath, tea, fridge and stove, photo wall, clock | house-life.js | 7 + 10 | done: TV with four shows, radio, washstand with a bubble bath and mirror on free walls; drawing desk, tea, clock that tells the time, fish tank, plants, rugs, bed, seats, shelf with stories, stove and fridge (to the kitchen), wardrobe, photos on the wall. Changed: the light follows the hour, so no lamp switch or curtains; the piano has its action but makes no music (no sounds except answer cues) |
| I11 | Companion's diary of small adventures | diary | 10 | done |
| I12 | Album of catches, records and trophies | album | 10 | done: inside Collection |

## J. Companions, farm, fields, kitchen, jobs, taxes

| # | Feature | From | Area | State |
|---|---|---|---|---|
| J1 | A guide on each side and 15 companions to adopt, some rare; one walks with you | catalog companions, pets | 9 + 10 | done (life_screens_test, story_test): one creature on every page, every picture made from its 3D model |
| J2 | Meals at 1 carrot or more a day, bowl for 3 or 7 days; hungry, weak, then gone after long neglect; a warning and a memorial garden | hunger.js, pets.js | 10 | done |
| J3 | Farm: 7 kinds of pens and animals, each with a name you can change; feed, feeder and silo; collect eggs, fluff, wool, milk, truffles, honey; eggs hatch after a lesson another day; three days without food and they die | farm-state.js | 10 | done |
| J4 | Fields: 10 farms, 29 crops; plant, water, grow, wilt, harvest; more plots, sprinkler; corn, beans and squash together | crops-state.js | 10 | done |
| J5 | Do all of J3 and J4 standing there: feed, water, harvest, fish food | farm.js, fields.js | 10 + 6 | done: one button, 27 jobs played through on the real island |
| J6 | Kitchen: 20 dishes, recipes found from what you've grown, cook, eat with your companion, feed the animals, give as a present; cookbook with what's missing | kitchen.js | 10 | done; a present goes through friends (area 2) |
| J7 | Jobs: farmhand, gardener, harvester, fisher, cook, accountant; daily wage; the main companion manages; morale, day off, give a dish; daily report | jobs.js | 10 | done |
| J8 | Crew housing with 2, 4 and 6 beds; who sleeps where | lodging.js, bedtime.js | 10 + 7 | done: walk into the bunkhouse; each bed and mat has its sleeper with a name, asleep at night |
| J9 | Tavern: a night out from 5 pm with toasts and stories; jukebox, darts, pool | afterHours.js, house-life.js | 10 + 7 | done: walk into the tavern; the evening out at the bar, darts, pool, and the jukebox plays the island radio |
| J10 | See the crew work and rest on the lawn, talk to them, their card | workers.js, jobCard.js, jobTalk.js | 9 + 10 | done: they wait, work and rest at home, talk, and open their card |
| J11 | Taxes each Monday: 5% and 2 a property (2% and 1 with an accountant), three days to pay, then a fee and the shop closes; history; the collector visits | jobs.js taxes | 10 | changed: the bill comes with the mail (mailbox), the otter shows it on the page; no visit in person |
| J12 | What happened while you were away is settled day by day, once | sync | 1 | done (rules_test) |

## K. Sea, collections, museum

| # | Feature | From | Area | State |
|---|---|---|---|---|
| K1 | Fish from the dock with a rod: wait, "!", catch; 10 fish of 4 rarities | fishing.js | 10 | done (life_games_test, life_play_test); at the real pier with the rod in her hand |
| K2 | Deep-sea trips with a captain, for 25 carrots, two a day (day and night); hold to reel, let go when it runs; keep it for meals or release it for stars; weights, records, 10 big fish | deepSea.js, charter | 10 + 8 | done (life_games_test, life_play_test); at the real pier with the rod in her hand, on the real sea; the captain is at the helm |
| K3 | Beach finds (20) by island, season and hour; dig fossils in pieces (15) with a shovel | collect.js, collect-3d.js | 10 + 6 | done |
| K4 | Museum with 4 halls you walk through; give one of each to Alba, who tells a true fact; read the labels | museum.js | 10 + 8 | changed: the museum is a screen with four halls and Alba's facts, opened from its door on the Geography island. No walk-in rooms: everything v90 showed is there |
| K5 | Collection book with silhouettes for what's missing; titles and 6 decorations as rewards | ui-pages.js, collect-decor.js | 10 | done |

## L. Village life

| # | Feature | From | Area | State |
|---|---|---|---|---|
| L1 | About 45 villagers with a name, a job, a place for each part of the day and their own lines | en-folk, es-folk, geo-folk, npc.js | 9 | done: 46 people with a job, a day and lines of their own (story_test reads all of them); few on stage at once, the ones with a favor first |
| L2 | They greet you by name, hour, weather, streak and words you know; in both languages on the English side | npc.js lines | 9 | done: story/lines, both languages on the English side |
| L3 | Friendship to 10 hearts: talk, give presents (what they love, like, dislike), help; birthdays count double; only goes up | npc.js | 9 | done: v90's rules and saved shape |
| L4 | Hearts open lines, a photo, a letter, a recipe, a discount | unlocks | 9 | done: lines, a photo, letters and 10% off at a friend's shop. The recipe existed in v90's rules but no villager had one |
| L5 | 3 to 5 favours a day a side, 1 to 3 questions from what you're learning; choose or type; carrots, hearts, sometimes a present | quests.js | 9 | done: Favors, in the talk bar |
| L6 | 10 village shops with keepers, opening hours, a day off, offers and limited stock; go inside and talk | shops.js, en-room.js, es-room.js | 10 + 7 + 8 | changed: all ten open from their door or stall with keeper, hours, days off, offers and stock. The shop with its keeper from the inside is a picture on its screen, not a room to walk through: that would take longer than today's one tap. Everything v90 sold is there. Compass Rose Maps is the stall "fold", Postcards & Pins the stall "twill" |
| L7 | Calendar: market on Saturday, fiesta on Friday, fishing tournament on Sunday (a cup), full moon, meteor showers, Día de Muertos, Posadas, Christmas, New Year, Friendship Day, national days, El Grito, companions' birthdays | events.js | 9 | done: Calendar, with what is on today and the tournament's cup |
| L8 | Events show on the islands: stalls, band and dancers, piñata, ofrenda, tree, lights, bunting, fireworks, balloons and cake | world events.js | 9 + 7 + 8 | done: tree, ofrenda, stalls, lights, bunting, petals, lanterns, fireworks, balloons; people gather. The birthday cake stands in the cottage (life/land/extras.js): make a wish, light the candles |
| L9 | Learning spots in the Geography village: Presidents' Walk with statues and "Who am I?", flag of the day on the pole, capitals tour, globe, quiz booth, signposts with real distances | geo-learn.js | 8 + 4 | done (islands_test): Presidents' Walk, flag of the day, signpost, quiz show, and doors to every game |
| L10 | Spanish village: trajinera with your name, lotería, penalty kicks, mariachi, food carts with options, bell | es-folk.js | 8 + 9 | done: trajinera with your name on its ends and on the awning's sides ("Mi amor" until there is one), lotería, penalty kicks, piñata, bells, mariachi; Beto makes your corn on the cob or in a cup, with everything or without chili, Luz your tamal with green salsa or sweet, a free taste as in v90; both are at their carts in their hours |
| L11 | Geography village: photographer, map folder, corn cook, harbour flags, lighthouse, air mail | geo-folk.js | 8 + 9 | done: photographer, map seller, corn cook and harbor master talk and lead the games; the air mail is tied up at the quay with a postcard from another country every day |
| L12 | Rides: bike, cart, carousel, zip line, balloon tour, trajinera, kayak; a friend can ride along | rides.js | 8 + 9 | done: carousel, swing, zip line, balloon, kayak, trajinera, bikes. The cart became the bikes. A friend takes the second seat, or she takes theirs ("Ride along"), on all but the swing: story/along.js |
| L13 | Name it: touch anything to learn its word; "find it", "what's this?", my words; type the name; counts for memory | name-it.js | 5 + 6 | done (nameit_test): on every island, at home and in the house; tap, type or say, and find it; the words named keep their tag. On Geography it asks statues, flags, landmarks, capitals and places, in English. The rules and words are v90's own file |
| L14 | Moves: wave, dance, bow, laugh, cry, clap, cheer, point, shrug, spin, sit, sleep | socialMoves.js | 9 | done: the hand button on the island |
| L15 | Photo mode: poses, filters by island, frame, download; album of 24 | socialPhoto.js, social.js | 9 | done: poses, looks, frame, the album of 24 |
| L16 | Village life pages: villagers, shops, collection, events, favours, album | ui-pages.js | 9 + 10 | done: neighbors, favors, calendar, album, shops, collection |

## M. Friends

| # | Feature | From | Area | State |
|---|---|---|---|---|
| M1 | Your 6-character code; add by code; list of friends | friends.js | 2 | done (accounts_test) |
| M2 | Who is online and where; join them there | realtime.js, friends.js | 1 + 2 | part: who is online and where, and going there; tested on a fake server only |
| M3 | Visit a friend's island; leave a heart, once a day | friends.js | 2 + 9 | done against a fake server: visiting, the heart, their mailbox from the list of friends |
| M4 | Send a present from your things, with a note; open what came | friends.js gifts | 2 | done (accounts_test) |
| M5 | Private messages: 280 letters, unread counts, delivered live; hide and report, block | chat.js | 2 + 9 + 1 | done against a fake server: messages, unread, hide and report (accounts_test); the list of blocked people comes from the account, also what another phone blocked, and a block without a connection is sent later (cloud_test); whoever is blocked never shows on the islands, in the chat or in a bubble, also when the list changes while they stand there (live_test). A block made on another phone arrives when the game is opened, or when one comes back to it after ten minutes |
| M6 | Island chat: a bubble over your head, a log, quick phrases, faces | world chat.js, multiplayer.js | 9 | done with two pretend friends (?friends=1): bubbles, phrases, faces, a log; not tried between two real accounts |
| M7 | See friends walk, ride, dress and decorate live; follow them; name tags | multiplayer.js | 9 | done against a fake server with two windows (live_test): they see each other, and what the owner puts out, moves, puts away or papers shows at the visitor's at once, outside and in the cottage. Not tried with the real server or with a v90 player on the other side |
| M8 | Together: high five, hug, hold hands, sit, ball, flying disc, fireworks at night, group photo; the other one says yes first | social.js | 9 | done with pretend friends: high five, hug, hands, sit, ball, disc, fireworks, group photo; the other one says yes first |
| M9 | Guestbook and letters on your island | social.js, setup_life_social.sql | 9 + 2 | done against a fake server: mailbox and guestbook |

## N. Me and settings

| # | Feature | From | Area | State |
|---|---|---|---|---|
| N1 | Name, character | settings | 2 | done |
| N2 | Spanish help on or off (English side) | settings es | 2 | done |
| N3 | Daily review time | settingsCard | 5 + 2 | done: Me, Learning |
| N4 | Sounds, buzz, music volume, game music, answer sounds | settings, sound.js | 2 + 3 | done: Me, Sound and voice |
| N5 | Voice: choose it (best ones starred), speed, test, how to get a better one on iPhone, Android and computer | settings voice | 2 | done |
| N6 | Reminders: every 2, 3 or 4 hours between two times; as a calendar file | settings every, makeICS | 2 | done |
| N7 | Notifications on this phone: on, off, test; what to do on iPhone | pushBox, push.ts | 1 + 2 | done on the phone's side; off in the preview on purpose, so not yet tried for real |
| N8 | How to put it on the home screen | settings | 2 | done |
| N9 | Weather on the islands | settings | 2 + 6 | done: Settings, Weather on the islands (H9) |
| N10 | Doors to island, fields, farm, kitchen, companions, shop, friends | settings grid | 2 | done: the Island tab leads to all of it |
| N11 | The island phone: map, missions, chat, friends, shop, bag, decorate, farm, kitchen, companions, trophies, diary, wardrobe, village, camera, taxes, settings, list, with marks for what's waiting | phone.js | 2 + 6 | **changed** SPEC: one place, no second menu inside the game. Every door must still exist |

## O. Sound

| # | Feature | From | Area | State |
|---|---|---|---|---|
| O1 | A quiet beat while a game is on, one a side | sound.js game | 3 | done (learn_test) |
| O2 | Right answers play two notes on the beat, higher in a run; a miss is a soft low tap; a flourish at the end | sound.js cue | 3 | done (learn_test) |
| O3 | The beat dips when the app speaks and stops while it listens | sound.js | 1 + 3 | done |
| O4 | Island radio with stations | sound.js music | 3 + 6 | done: it comes on with the island; stations and volume in Me |
| O5 | No other sound effects | user's wish | all | done at this merge: the church bells swing without a sound, and their game is played by eye; the outdoor games are checked in play_test |

## P. For whoever runs it

| # | Feature | From | Area | State |
|---|---|---|---|---|
| P1 | Daily review of answers she said should count | review/fetch.js, mark.js, fixes.js | 1 | done: the remake reads fixes.js while it runs, so an approved answer counts without a new build (review/README.md) |
| P2 | Reminder sender | server/push.ts | 1 | done: untouched |
| P3 | Preview a date or hour with `?date=` and `?time=` | events.js, timeOfDay.js | 9 + 6 | done: both |
