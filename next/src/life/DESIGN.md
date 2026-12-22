# Island life: how it plays

One sentence: **learning pays carrots, carrots plant something, and something you planted is ready tomorrow.**

## The loop
```
 learn ──> carrots ──> the thing you're saving for ──> plant / adopt / build
   ^                                                        │ it grows overnight
   └── tomorrow's reason to open the app <── pick, collect, cook, share <┘
```
- **The wish** ties learning to the island. There is always exactly one thing you are saving for (chosen for you, or picked by you in the shop). It stays until you buy it or change it: when there is enough it says so, and no dearer one takes its place. Its bar fills on the lesson's end screen, on Today and in the shop: "Flower field, 64 of 100". It is the only bar that follows the player around.
- **Carrots come from learning** (plus missions and trophies, as before) and only leave through the shop, wages, meals and taxes. Nothing harvested is ever sold: harvest feeds, cooks, gifts and fills the museum.
- **Growth is visible.** Every spend changes the island at once (a bed of soil, a new animal) and again the next day.

## The round: what a two-minute visit looks like
The game keeps one short, ordered list of what needs hands today, "the round": pick what's ready, feed who is hungry, water, replant, then pay a bill or claim a goal if there is one. The action button always holds the next job. Press it: she walks there and does it, and the button already shows the next one. A garden, a coop and a companion take about 40 seconds. When the list is empty the button says so and the island rests: "All done. Your corn is ready tomorrow."
Off the round, never nagging: cast a line, cook, dig, decorate.

| time | visit |
|---|---|
| 0:00 | Open. Something is ready: say what, in one line. |
| 0:10 | A lesson (from Today). The wish bar fills. |
| 1:15 | The round: pick 3 tomatoes, water 4, feed the hens. |
| 1:50 | Buy, plant or cook one thing. "Ready Thursday." |

## Coming back
After two or more missed days one calm card replaces every warning: **what grew**, **what the crew did**, **who we lost** (named, no blame), then **one button** for the thing to do now. If a feeder, bowl or sprinkler would have prevented a loss, it says so once. Rules are unchanged: bought animals and plants still need care; the starter never starves; trees only rest.

The order everywhere (`round.js` groups): who can't wait, the harvest, a late bill, the rest. Nobody comes home to a bill first, and the button on the card does exactly what it says.

## A new player's first week (played on a phone, two lessons a day)
| Day | What she finds |
|---|---|
| 1 | two lessons, 95 carrots, the shop: "Saving for a flower field, 95 of 100" |
| 2 | the bunny's breakfast on the island, goals, the first field: four presses plant it |
| 3 | water, favours |
| 4 | "Sunflower: ready to pick", plant again, fishing |
| 5, 6 | village shops, a rod, the first fish; the calendar |
| 7, 8 | the rabbit hutch, put down and looked at; the otter's first bill, with what it is for |

Before the farm opens there is no farm page to land on: feeding happens on the island. Before the crew opens the bill is a page of its own.

## Opening order for a new player
Each system opens because of something the player just did. It gets one line and one button, never a tutorial. Old saves have everything open.

The table, its order and the rules are in `core/systems.js` (one table for the whole game), at most one new thing a day.

## Screens: twenty lists become seven
Everything daily happens in the world with the action button, and the same jobs work on the Land board when there is no 3D.

| Screen | Its one job | Replaces |
|---|---|---|
| **Land** | tend everything on one board | Farm, Fields, pen dialogs, sprinklers, feeders |
| **Shop** | turn carrots into something (one counter for every shop) | Shop, village shop sheets, Fields prices, tavern/bunkhouse prices |
| **Kitchen** | cook a dish, share it | Kitchen, cookbook |
| **Bag** | use what I own: wear, place, companions | My things, Wardrobe, My companions |
| **Crew** | who works, and the money that leaves | Jobs, bunkhouse, tavern, Taxes |
| **Album** | everything I found and won | Album, Collection, museum, trophy wall, trophies, Diary |
| **Goals** | what pays carrots today and this week | Missions |

In the world: the shops, stalls and the museum are doors that open their counter as a screen (no walk-in rooms). Fishing works at every pier. La Reina lies at your own dock, and out at sea the picture is the real 3D sea with your fisher at the helm. Companions who need breakfast wait in a row by the cottage; fed, they walk to their work, and from 5 pm to the tavern. Say hi, press again for their work.

Two small games: **the line** (pier and La Reina: cast, wait, strike, play the fish) and **the stove** (chop, stir, heat; ten seconds). Cooking never fails and stars change nothing but pride. Fish odds are the old ones; only the hands-on part is new.

## Rules for every screen
Price, amount and result are always on the button's row: "Plant tulip · 3 · ready Wednesday". A button that can't be used says why ("Need 12 more") instead of going grey. After spending, the thing itself appears; there is no "OK". Dates are weekdays, not counts. One language per button.
