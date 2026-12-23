# The switch: the remake takes the old game's place

Nothing here has been done. The preview at `/next/` and the old game at the root stay as they are until the user says so. "v90" below means the old game, whatever number it carries that day (91 at the time of writing).
`node test/switch_test.mjs` plays the whole day on this machine: v90 → remake → v90 → remake, one phone, its real save, caches and workers. `node test/release_test.mjs` plays the publishing on a throwaway copy of the repository: release, an answer approved in between, release, back, release, and every reason to refuse.

## Two branches

| Branch | What it holds | Who writes there |
|---|---|---|
| `source` | everything the game is made from: `next/`, the tests, `release.mjs`, `switch.mjs`, this file, and the old game's files the build reads | whoever works on the game |
| `main` | only the built release, which is what GitHub Pages shows | `release.mjs`, and the daily review, which edits `fixes.js` and nothing else |

`/next/` on `main` is no longer the remake. It is the preview's way out, made by the release, and it stays there also when going back to v90.

**Never empty the main folder by hand** (`.t3/projects/poco-a-poco`), and never delete it to "start clean": `.private/` and `dev/` live there outside git, and nobody else has them. Releases don't need that folder at all.

## What is released

`node next/switch.mjs <empty folder> <number>` writes the whole site of that day into a folder, to look at (about 1,250 files of v90 plus the remake). It changes nothing in the repo and publishes nothing. What goes out is made by `release.mjs`, which uses it.

| Address | What stands there |
|---|---|
| `/index.html`, `/manifest.json`, `/sw.js` | the remake's, in place of v90's |
| `/dist/`, `/models/`, `/draco/`, `/fonts/`, `/art/…` | the remake's files, moved up from `/next/`. No name clashes with v90's (the script stops if one ever does) |
| `/next/` | `next/switch/`: a page that says the preview is over, and a worker that ends the preview's |
| everything else | v90's files at their old addresses. The remake uses its drawings, flags and voices for good. Its code (`app.js`, `world/`, `life/`…) stays a month for pages that are still open on it |

What changes on the way, all done by the script:

- `PREVIEW` is false, so it plays on `pocoapoco.v1` and saves to the account. `release.mjs` gives it the next number.
- `index.html`: icons beside it, `noindex` gone, the first line reads `pocoapoco.side`.
- `manifest.json`: v90's `start_url` (`./index.html`), `scope` and icons, and no `id`, as v90 has none. With another `start_url` or an `id`, an icon already on a home screen would be a different app.
- The worker stays at `/sw.js` with the same scope, so reminders go on without asking again. Its caches are called `poco-game-*`. At its first start it deletes the preview's (`poco-next-*`), and after 30 days v90's (`pocoapoco-v*`).

## The daily review of answers

`fixes.js` at the root is not built into the remake. The game reads it while it runs: network first, the last copy without a connection, and never kept for good. So after the switch the review edits **only `fixes.js`, on `main`,** and pushes it: no build, no `VERSION`, nothing else. An answer approved in the morning counts at the next start, or when somebody comes back to the open game after a few hours. A phone that still has an older copy only misses the newest answers. A damaged file is ignored piece by piece and never stops a lesson.

Until the switch nothing changes: v90 keeps `fixes.js` for each `VERSION`, so the review still raises the number in the root `sw.js`. Both ways stand in `review/README.md`; on the day, whoever runs the review follows its second part, and the first part again if v90 comes back.

## The preview's way out

Whoever has `/next/` on a phone opens it from the preview's own cache, so a redirect alone would never be seen. Every start asks for a new `/next/sw.js`: that one deletes the preview's files, unregisters itself and loads the page again, now from the network. The page goes on to the game. If the person had played in the preview, it first says that this was on a copy, offers it as a file, and then clears `pocoapoco.next.*`. Keep `/next/` for at least half a year: some phone will open it late.

## Before the day

1. Everything in `node test/run.mjs` passes on the head that goes out, `switch_test`, `devices_test` and `sync_test` too.
2. Try the release on a real phone from a private address: install, offline, a lesson with the microphone, a reminder.
3. Agree on an hour when nobody plays. v90 changes over by itself when the new worker is in: not during a lesson, but it doesn't wait for a word board or a Geography game.
4. **The day before: make the folder `poco-source` and run `node next/release.mjs` there** ("Publishing" below). It asks everything that could stop a release, then runs every test, about an hour and a half, and publishes nothing. On the day the release accepts that proof, for exactly this commit of `source`, so nobody waits for the tests with their phone locked. After it nothing may be committed to `source` until the switch, or the tests run again.

## On the day, in this order

1. **Both people send their last play.** They open v90 with a connection on **every** device they use, look at the account page until it says that the progress is saved, and **wait about 10 seconds more** before closing it: v90 says "saved" a moment before its last save is out.
2. **Write down for each person**, before that last page is closed, from the device they used last: the carrots, the days in a row, and what the island looks like (a screenshot of it, how many animals and companions). Step 7 compares with this. **From here on nobody plays on a device until it has changed over** (steps 7 and 8).
3. **Back up the database**, now that everything is in it: Supabase, Database, Backups, or `select * from public.progress` saved as a file. Look into it: one row per account, long texts, and `at` from the last few minutes for who played today.
4. Run `setup_history.sql` in the SQL Editor. From now on every account keeps older copies, and an old copy can't replace a newer one. It works with v90 too.
5. **Change the daily review over**, in the main folder (`dev/` is outside git, so only there): keep a copy of `dev/daily-review.md` as `dev/daily-review-before.md`, put what `dev/daily-review-after.md` says in its place, and take off its first line ("NOT IN USE YET"). From then on it edits only `fixes.js` and never raises a number. With the old text it would raise the number in the released `sw.js`, and the next release would refuse.
6. Publish the release, in `poco-source`: `node next/release.mjs --push` ("Publishing" below). A few minutes; GitHub Pages needs one or two more.
7. Open one device. For about a second it shows v90, then the remake comes by itself. Look first at **carrots, days in a row and the island**, and compare with what was written down in step 2. Play one lesson. "Saved to your account" must stand in Me.
8. Then the other devices, one after the other, each person's compared too. A phone without a connection still opens v90; the remake comes at its next start with one.
9. Open `/next/` where the preview was installed, and take its icon off the home screen.

If two devices did something on the island apart from each other, the second one asks which to go on with. The other one is kept under Me, Backup and more, Your other progress.

## Publishing

The switch itself and every later fix go the same way: one script, run from `source`, in a folder of its own (a git worktree), never in the main folder.

Once, the day before the switch, from any checkout of the repository. The new folder `poco-source` stands beside it, and that is where everything below is typed:

```
git fetch origin
git push origin <the head that passed everything>:refs/heads/source
git worktree add ../poco-source source
cd ../poco-source
npm install --prefix next
node next/release.mjs            # asks everything that could stop it, builds, runs every test (about an hour and a half), says what would go out
```

Before the switch `main` may still move (the review raises v90's number). If the script says that something is different on `main`: `git merge origin/main`, commit, `git push origin source`, again.

The switch, on the day, in `poco-source`:

```
node next/release.mjs --push     # publishes it; the tests that passed for this commit aren't run again
```

Every later release, in `poco-source`:

```
git checkout -- next/dist next/sw.js next/index.html     # the build writes these, and a pull stops at them
git pull --ff-only
node next/release.mjs            # everything but publishing; the tests run once for each commit
node next/release.mjs --push
```

What it does, and when it refuses (then nothing has been published). It asks all of this before the tests, and once more right before the push:

- Everything must be committed and pushed to `source`, so what is live can always be built again. It refuses otherwise, and when any test fails.
- It looks at `main` on GitHub at that moment and puts the release on top of it as one more commit, without a force push. If `main` moves between the look and the push, it refuses: run it again.
- It takes the newest `fixes.js` from `main`, never the copy in `source`. It refuses if that one can't be read, and if anybody changed something else on `main`. What is only in `source` doesn't count as a change there.
- The number is one more than the highest that is live. The message of the commit holds it, the source it was made from, and the last commit of v90.

GitHub Pages needs a minute or two. Then step 7 of the day.

## Rolling back to v90

The remake writes v90's save and keeps its own things under `S.next`, which v90 carries along. Nothing has to be turned back.

1. **First** in the SQL Editor: `drop trigger if exists keep_progress on public.progress;` The table with the copies stays. Without this, a phone that starts v90 with an empty save could be refused by the guard.
2. In `poco-source`:

   ```
   node next/release.mjs back           # says what would go out
   node next/release.mjs back --push    # publishes it
   ```

   It puts v90's files back as they last were, on top of `main`, without force. It reads the number that is live and gives v90's worker a higher one: with an old number a phone might keep what it has. The newest `fixes.js` and `/next/` stay.
3. A phone that has the remake open goes on with it until its next start (its files stay beside v90's for that). Then it is v90 again, with everything done in between.
4. The daily review goes back too: `dev/daily-review-before.md` becomes `dev/daily-review.md` again, in the main folder. v90 needs its number raised with every change of `fixes.js`.

Forward again: run `setup_history.sql` once more, put the new text of the daily review back (step 5 of the day), then `node next/release.mjs --push`.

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

Do it in `source` and run every test; the next release takes them off `main`. Some tests compare with v90's own code and have to go with it.
