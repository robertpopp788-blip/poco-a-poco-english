# The switch: the remake takes the old game's place

Nothing here has been done. The preview at `/next/` and the old game (v90) at the root stay as they are until the user says so.
`node test/switch_test.mjs` plays the whole day on this machine: v90 → remake → v90 → remake, one phone, its real save, caches and workers.

## What is released

`node next/switch.mjs <empty folder> 91` writes the whole site of that day into a folder (about 1,250 files of v90 plus the remake). It changes nothing in the repo and publishes nothing.

| Address | What stands there |
|---|---|
| `/index.html`, `/manifest.json`, `/sw.js` | the remake's, in place of v90's |
| `/dist/`, `/models/`, `/draco/`, `/fonts/`, `/art/…` | the remake's files, moved up from `/next/`. No name clashes with v90's (the script stops if one ever does) |
| `/next/` | `next/switch/`: a page that says the preview is over, and a worker that ends the preview's |
| everything else | v90's files at their old addresses. The remake uses its drawings, flags and voices for good. Its code (`app.js`, `world/`, `life/`…) stays a month for pages that are still open on it |

What changes on the way, all done by the script:

- `PREVIEW` is false, so it plays on `pocoapoco.v1` and saves to the account. `switch.mjs` takes the version as its second word.
- `index.html`: icons beside it, `noindex` gone, the first line reads `pocoapoco.side`.
- `manifest.json`: v90's `start_url` (`./index.html`), `scope` and icons, and no `id`, as v90 has none. With another `start_url` or an `id`, an icon already on a home screen would be a different app.
- The worker stays at `/sw.js` with the same scope, so reminders go on without asking again. Its caches are called `poco-game-*`. At its first start it deletes the preview's (`poco-next-*`), and after 30 days v90's (`pocoapoco-v*`).

## The daily review of answers

`fixes.js` at the root is not built into the remake. The game reads it while it runs: network first, the last copy without a connection, and never kept for good. So after the switch the review edits **only `fixes.js`** and pushes it: no build, no `VERSION`, nothing else. An answer approved in the morning counts at the next start, or when somebody comes back to the open game after a few hours. A phone that still has an older copy only misses the newest answers. A damaged file is ignored piece by piece and never stops a lesson.

Until the switch nothing changes: v90 keeps `fixes.js` for each `VERSION`, so the review still raises the number in the root `sw.js`. Both ways stand in `review/README.md`; on the day, whoever runs the review follows its second part.

## The preview's way out

Whoever has `/next/` on a phone opens it from the preview's own cache, so a redirect alone would never be seen. Every start asks for a new `/next/sw.js`: that one deletes the preview's files, unregisters itself and loads the page again, now from the network. The page goes on to the game. If the person had played in the preview, it first says that this was on a copy, offers it as a file, and then clears `pocoapoco.next.*`. Keep `/next/` for at least half a year: some phone will open it late.

## Before the day

1. Everything in `node test/run.mjs` passes on the head that goes out, `switch_test` and `devices_test` too.
2. Try the release on a real phone from a private address: install, offline, a lesson with the microphone, a reminder.
3. Agree on an hour when nobody plays. v90 changes over by itself when the new worker is in: not during a lesson, but it doesn't wait for a word board or a Geography game.

## On the day, in this order

1. **Back up the database**: Supabase, Database, Backups, or `select * from public.progress` saved as a file. Look into it: one row per account, long texts.
2. Both people open v90 with a connection on **every** device they use, see "saved to your account", and close it. This empties what was still waiting on a phone.
3. Run `setup_history.sql` in the SQL Editor. From now on every account keeps older copies, and an old copy can't replace a newer one. It works with v90 too.
4. Build the release into an empty folder, look at it once with a fake account, and publish it: its content becomes the root of `main`. Tag the commit before it `v90-last`.
5. Open one device. For about a second it shows v90, then the remake comes by itself. Look first at **carrots, days in a row and the island**, and compare with v90's numbers from step 2. Play one lesson. "Saved to your account" must stand in Me.
6. Then the other devices, one after the other. A phone without a connection still opens v90; the remake comes at its next start with one.
7. Open `/next/` where the preview was installed, and take its icon off the home screen.

If two devices did something on the island apart from each other, the second one asks which to go on with. The other one is kept under Me, Backup and more, Your other progress.

## Rolling back to v90

The remake writes v90's save and keeps its own things under `S.next`, which v90 carries along. Nothing has to be turned back.

1. **First** in the SQL Editor: `drop trigger if exists keep_progress on public.progress;` The table with the copies stays. Without this, a phone that starts v90 with an empty save could be refused by the guard.
2. Put `v90-last` back at the root, but with a **higher** `VERSION` in `sw.js` (`pocoapoco-v92`): with the old number a phone might keep what it has. Leave `/next/` as it is.
3. A phone that has the remake open goes on with it until its next start. Then it is v90 again, with everything done in between.

What v90 doesn't show: things only the remake has (Name it's own records, what waits in "Your other progress"). They stay in the save or on the device and are there again when the remake comes back.

## If somebody's progress looks wrong

1. Don't erase anything and don't play on with that device.
2. Me, Backup and more, **Your other progress**: every copy that something took the place of, on that device. "Use this one" brings it back and keeps the present one.
3. In the account: `select id, why, kept, length(json) from public.progress_history where user_id = '…' order by id desc;` How to put one back stands at the end of `setup_history.sql`.
4. The last save v90 wrote on a device is kept there as "before-next" and never pushed out by newer copies.

## A month later

Take v90's own code away from the site: `app.js`, `ui*.js`, `styles.css` and the other files only v90 loads. Three groups must stay:

- what the remake reads while it runs: `fixes.js`;
- what the remake shows: `art/`, `pics/`, `flags/`, `voice/`, and the models it borrows (`world/life/collect-3d.glb`);
- what its build reads: the lessons, boards, maps and account code at the root (`data.js`, `words*.js`, `boards*.js`, `es/`, `geo.js`, `flags.js`, `*map.js`, `cloud.js`, `realtime.js`, `config.js`, `world/catalog.js` and so on, about 30 files).

Do it on a branch and run every test. Some tests compare with v90's own code and have to go with it.
