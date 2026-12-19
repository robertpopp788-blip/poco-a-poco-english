# 2D UI audit (December 2026, v72)

Clicked through every side in Chrome at 390 px (phone) and 1200 px (desktop): side picker, onboarding, the home screen of each side,
a lesson, Progress, Settings and Account. Shots: `dev/shots/ui-before-*.png` (from `node dev/shot-ui.js before`).

## What feels clunky

**Home is one long scroll (the biggest problem)**
- English home is about 3,200 px tall on a phone (8 screens); Geography about 4,500 px; Spanish about 3,300 px.
- It mixes everything in one column: greeting, the 3D island entry, the wallet, the Today card, Missions, a welcome tip,
  two "start" buttons, lesson tiles, the full word-board card (level picker, board picker, mode switch, three buttons, medal chip),
  a sign-in card, the level line, a reminders card and two "switch side" links.
- There is no single answer to "what should I do now?". "Learn something new" (Today card), "Start Grammar", "Do all 3 now",
  the board's "Play the board" and the missions list all compete, each in a different style.
- Geography shows every control of every game at once (US Presidents, US Capitals, Europe Capitals, Flags, Look-alikes:
  about 70 buttons and chips). You can't see what you've finished without reading each card.

**Navigation**
- The bottom bar has only Home, Progress and Settings. The island, the shop, friends, the trophy room and missions are reached
  from buttons scattered over the home screen.
- Pages have three different headers: the coloured "band" (Progress, Settings), the "‹ Back to the island" ghost button
  (a Geography game opened from the island), and a lone "Back" button at the bottom (Account). Some pages have no back at all.
- Escape and the phone's back button don't go back: the browser back leaves the app, because nothing is pushed to history.
- Switching sides is two underlined links at the very bottom of home, and a segmented control at the top of Settings.

**Layout and polish**
- The fixed bottom bar floats over content and there is no bottom padding on some pages, so the last card can sit under it.
- Pages fade in, but content height changes after load (wallet, Today card, missions fill in), which nudges things down.
- Spacing and corner sizes differ from card to card (14, 16, 18, 22 px radii; 10, 12, 14, 16 px gaps), and between sides.
- Several small links are under 44 px tall (underlined text links: Trophy room, 5 min a day, Sign in, Set daily reminders, the
  level chips on Geography).
- Desktop (1200 px) is a 480 px phone column in the middle of an empty page; the tab bar is the same narrow pill.

**Settings**
- One long page of 11 cards in no clear order: side, name and toggles, character, voice (with a long block of phone
  instructions), review time, reminders, home-screen help, level, account, backup, erase. Account and level are near the bottom.

## What we're changing (part A, the 2D shell)

1. A fixed bottom tab bar on all three sides: **Today, Learn, Island, Trophies, Me**. Same names on every side, the active tab
   is marked, 44 px+ targets, room left under every page.
2. **Today**: a greeting, one big **Continue** button that picks the next best thing (due quick checks, then today's lesson,
   then a new word board or game), the carrot wallet, and missions. Nothing else.
3. **Learn**: every game as a compact row with a progress ring, grouped in sections that open and close
   (English/Spanish: Lessons, Word boards; Geography: Presidents, Capitals, Flags, Look-alikes). Open/closed and the scroll
   position are remembered.
4. One page header (title + back button) on every page that isn't a tab; Escape, the browser/phone back button and a swipe from
   the left edge go back. Page changes use the View Transitions API where it exists (a plain swap elsewhere), and pages reserve
   space so nothing jumps.
5. **Me** (Settings) in clear sections: Profile, Learning, Voice, Reminders, Account and data, Other sides.
6. Shared spacing/size tokens for all three looks (Cozy, Fiesta, Talavera); each side keeps its colours.

Out of scope here: game screens and feedback (part B), the 3D island HUD (part C).

## What was built (part A)

- `ui.js` (new, loaded before app.js): remembers the last main tab, draws progress rings and Learn's fold-away sections
  (open/closed and Learn's scroll position are remembered), adds a back arrow to the header band of every inner page, and
  handles going back: the arrow, Escape, the browser/phone back button (a history entry per inner page) and a swipe from
  the left edge. Tab switches and going back use View Transitions where the browser has them.
- `ui.css` (new): shared tokens (`--sp-*`, `--r-*`, `--tap: 44px`), the five-tab bar, Today's Continue button, Learn's
  sections and compact lesson tiles, Me's sections, two columns for Learn on wide screens, `scrollbar-gutter: stable`.
- `app.js`: the tab bar is drawn from the line icons (`IC`); `home()` and `geoHome()` draw Today or Learn; Continue picks
  due quick checks, then today's next lesson, then an unfinished word board (Geography: the first game with first finishes
  left), else another round. The old "Walk the island" banner, the duplicate Start / Do all buttons and the sign-in and
  reminder cards moved (Island tab, Learn, Me). Settings became **Me**: You, Learning, Sound and voice, Reminders, Account
  and friends (with a Friends button), Other sides. One Geography game opened from its building gets the shared header.
- `memory.js`: `plan()` now sets the side up first (it used to rely on the Today card being drawn first).
- All `data-act` names are unchanged; old tests that play from home now start on the Learn tab.
